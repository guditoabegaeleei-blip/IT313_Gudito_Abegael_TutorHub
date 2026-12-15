import { create } from "zustand";

export type UserAccount = {
  fullName: string;
  studentId: string;
  password: string;
};

type AuthStore = {
  account: UserAccount | null;
  isLoggedIn: boolean;
  register: (account: UserAccount) => void;
  login: (studentId: string, password: string) => boolean;
  logout: () => void;
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  account: null,
  isLoggedIn: false,

  register: (account) => {
    set({
      account,
      isLoggedIn: false,
    });
  },

  login: (studentId, password) => {
    const account = get().account;

    if (
      !account ||
      account.studentId !== studentId ||
      account.password !== password
    ) {
      return false;
    }

    set({ isLoggedIn: true });
    return true;
  },

  logout: () => {
    set({ isLoggedIn: false });
  },
}));
