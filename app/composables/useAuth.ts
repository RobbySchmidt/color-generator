import type { User } from "~/types/store"
import { useLocalStorage } from "@vueuse/core"
import { computed } from "vue"

// Stores only the safe, public fields of the chosen demo user (never the password).
type StoredUser = Pick<User, "id" | "name" | "email" | "avatar" | "role">

const currentUser = useLocalStorage<StoredUser | null>("aurora-user", null, {
  serializer: {
    read: (v): StoredUser | null => {
      try {
        return v ? JSON.parse(v) : null
      }
      catch {
        return null
      }
    },
    write: v => JSON.stringify(v),
  },
})

export function useAuth() {
  const isLoggedIn = computed(() => currentUser.value != null)

  function signIn(user: User) {
    currentUser.value = {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
    }
  }

  function signOut() {
    currentUser.value = null
  }

  return { currentUser, isLoggedIn, signIn, signOut }
}
