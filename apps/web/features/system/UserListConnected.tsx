"use client";

import { UserList } from "./UserList";
import { setUserActive } from "./actions";
import type { SystemUser } from "./types";

export function UserListConnected({ users }: { users: SystemUser[] }) {
  return <UserList users={users} onSetActive={setUserActive} />;
}
