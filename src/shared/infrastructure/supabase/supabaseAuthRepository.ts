import type { Session, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseClient } from "./supabaseClient";
import type {
  AuthSession,
  SignInCredentials,
  UserAccountAccess,
  UserRole,
  UserStatus,
} from "../domain/entities";
import type { AuthRepository } from "../domain/repository";

interface AuthLoginEdgeResponse {
  principal: {
    id: string;
    username: string | null;
    email: string | null;
    appRole: string | null;
  };
  session: {
    access_token: string;
    refresh_token: string;
  };
}

function mapUser(
  user: User,
  username: string | null = null,
  email: string | null = null,
): AuthSession["user"] {
  const rawEmail =
    email ??
    (typeof user.user_metadata?.email === "string"
      ? user.user_metadata.email
      : null);
  return {
    id: user.id,
    username:
      username ??
      (typeof user.user_metadata?.username === "string"
        ? user.user_metadata.username
        : null),
    email: rawEmail,
    appRole:
      typeof user.app_metadata?.role === "string"
        ? user.app_metadata.role
        : null,
  };
}

function mapSession(session: Session | null): AuthSession | null {
  if (!session?.user) return null;
  return { user: mapUser(session.user) };
}

async function extractEdgeErrorMessage(
  error: unknown,
  fallback: string,
): Promise<string> {
  if (error && typeof error === "object" && "context" in error) {
    const context = (error as { context?: Response }).context;
    if (context && typeof context.json === "function") {
      try {
        const body = (await context.json()) as { error?: string };
        if (body?.error) return body.error;
      } catch {
        // Ignore JSON parse errors and fall back
      }
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export class SupabaseAuthRepository implements AuthRepository {
  isConfigured(): boolean {
    return isSupabaseConfigured && supabaseClient !== null;
  }

  async signInWithUsername(
    credentials: SignInCredentials,
  ): Promise<AuthSession> {
    if (!supabaseClient) {
      throw new Error("Supabase client is not configured.");
    }

    const { data, error } =
      await supabaseClient.functions.invoke<AuthLoginEdgeResponse>(
        "auth-login",
        {
          method: "POST",
          body: {
            username: credentials.username,
            password: credentials.password,
          },
        },
      );

    if (error) {
      const message = await extractEdgeErrorMessage(
        error,
        "Invalid username or password.",
      );
      throw new Error(message);
    }

    if (!data?.session?.access_token || !data.session.refresh_token) {
      throw new Error("Authentication did not return a valid session.");
    }

    const { data: sessionResult, error: setSessionError } =
      await supabaseClient.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });

    if (setSessionError || !sessionResult.user) {
      throw new Error(
        setSessionError?.message ??
          "Failed to establish authenticated session.",
      );
    }

    return {
      user: mapUser(
        sessionResult.user,
        data.principal?.username ?? credentials.username,
        data.principal?.email ?? null,
      ),
    };
  }

  async signOut(): Promise<void> {
    if (!supabaseClient) return;
    await supabaseClient.auth.signOut();
  }

  async getAccountAccess(userId: string): Promise<UserAccountAccess> {
    if (!supabaseClient) {
      return { username: null, role: null, status: null };
    }

    const { data, error } = await supabaseClient
      .from("profiles")
      .select("username, role, status")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Unable to verify account status and role: ${error.message}`,
      );
    }

    return {
      username: (data?.username as string | undefined) ?? null,
      role: (data?.role as UserRole | undefined) ?? null,
      status: (data?.status as UserStatus | undefined) ?? null,
    };
  }

  async getCurrentSession(): Promise<AuthSession | null> {
    if (!supabaseClient) return null;
    const { data } = await supabaseClient.auth.getSession();
    return mapSession(data.session);
  }

  onSessionChange(listener: (session: AuthSession | null) => void): () => void {
    if (!supabaseClient) return () => {};

    const { data } = supabaseClient.auth.onAuthStateChange(
      (_event, nextSession) => {
        listener(mapSession(nextSession));
      },
    );

    return () => {
      data.subscription.unsubscribe();
    };
  }
}
