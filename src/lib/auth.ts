const KEY = "srb_admin_authed";

export const isAdminAuthed = (): boolean => {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEY) === "1";
};

export const loginAdmin = (username: string, password: string): boolean => {
  if (username === "admin" && password === "123456") {
    localStorage.setItem(KEY, "1");
    return true;
  }
  return false;
};

export const logoutAdmin = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
};
