import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readJSON, removeKey, STORAGE_KEYS, writeJSON } from '../utils/storage';
import { normalizeEmail } from '../utils/validation';

/**
 * Local prototype AuthContext.
 *
 * IMPORTANT: Stores child profiles and the current session locally in
 * AsyncStorage so the prototype works completely offline without a backend.
 * It is NOT secure production authentication (do not use real sensitive passwords).
 */

const AuthContext = createContext(null);

function makeUserId() {
  return `child_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function encodePrototypeSecret(secret) {
  let hash = 2166136261;
  const input = `hh_proto_v1:${secret}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `proto_${(hash >>> 0).toString(16)}`;
}

function toPublicProfile(record) {
  if (!record) return null;
  return {
    id: record.id,
    childName: record.childName,
    email: record.email,
    createdAt: record.createdAt,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const savedSession = await readJSON(STORAGE_KEYS.SESSION, null);
        if (!savedSession || !savedSession.userId) {
          return;
        }
        const users = await readJSON(STORAGE_KEYS.USERS, []);
        const matched = Array.isArray(users)
          ? users.find((item) => item.id === savedSession.userId)
          : null;

        if (isMounted && matched) {
          setUser(toPublicProfile(matched));
        } else if (isMounted) {
          await removeKey(STORAGE_KEYS.SESSION);
        }
      } catch (error) {
        console.warn('[AuthContext] Failed to restore session:', error);
      } finally {
        if (isMounted) {
          setIsCheckingSession(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const register = useCallback(async ({ childName, email, password }) => {
    const cleanName = typeof childName === 'string' ? childName.trim() : '';
    const cleanEmail = normalizeEmail(email);

    const existingUsers = await readJSON(STORAGE_KEYS.USERS, []);
    const usersList = Array.isArray(existingUsers) ? existingUsers : [];

    const alreadyExists = usersList.some((item) => normalizeEmail(item.email) === cleanEmail);
    if (alreadyExists) {
      return {
        ok: false,
        field: 'email',
        error: 'An account with this email is already registered on this device. Please log in instead.',
      };
    }

    const newRecord = {
      id: makeUserId(),
      childName: cleanName,
      email: cleanEmail,
      passwordToken: encodePrototypeSecret(password),
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...usersList, newRecord];
    const savedUsers = await writeJSON(STORAGE_KEYS.USERS, nextUsers);
    if (!savedUsers) {
      return {
        ok: false,
        error: 'Could not save the new profile on this device. Please try again.',
      };
    }

    await writeJSON(STORAGE_KEYS.SESSION, {
      userId: newRecord.id,
      signedInAt: new Date().toISOString(),
    });

    const publicProfile = toPublicProfile(newRecord);
    setUser(publicProfile);
    return { ok: true, user: publicProfile };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const cleanEmail = normalizeEmail(email);
    const users = await readJSON(STORAGE_KEYS.USERS, []);
    const usersList = Array.isArray(users) ? users : [];

    const matched = usersList.find((item) => normalizeEmail(item.email) === cleanEmail);
    if (!matched) {
      return {
        ok: false,
        field: 'email',
        error: "We couldn't find an account with that email on this device. Try registering first.",
      };
    }

    if (matched.passwordToken !== encodePrototypeSecret(password)) {
      return {
        ok: false,
        field: 'password',
        error: 'That password does not match. Please double-check and try again.',
      };
    }

    const savedSession = await writeJSON(STORAGE_KEYS.SESSION, {
      userId: matched.id,
      signedInAt: new Date().toISOString(),
    });
    if (!savedSession) {
      return {
        ok: false,
        error: 'Could not start your session on this device. Please try again.',
      };
    }

    const publicProfile = toPublicProfile(matched);
    setUser(publicProfile);
    return { ok: true, user: publicProfile };
  }, []);

  const logout = useCallback(async () => {
    await removeKey(STORAGE_KEYS.SESSION);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isCheckingSession,
      register,
      login,
      logout,
    }),
    [user, isCheckingSession, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
