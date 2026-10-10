"use client"
import { LuLogOut } from "react-icons/lu"
import { signOut, useSession } from "next-auth/react"
import Avatar from "./Avatar"

const Footer = () => {
    const { data: session } = useSession();
    const user = session?.user;

    return (
        <div className="flex shrink-0 items-center gap-2.5 border-t border-white/8 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {user && (
                <>
                    <Avatar user={user} size={34} className="shrink-0" />
                    <div className="min-w-0 flex-1 text-sm leading-5">
                        <p className="truncate font-semibold">{user.name}{user.isGuest ? " · guest" : ""}</p>
                        {!user.isGuest && <p className="truncate text-xs text-white/55">{user.email}</p>}
                    </div>
                </>
            )}
            <button
                onClick={() => signOut({ callbackUrl: "/" })}
                aria-label="Sign out"
                title="Sign out"
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white ${user ? "h-9 w-9 shrink-0" : "w-full px-3 py-2"}`}
            >
                <LuLogOut size={17} /> {!user && "Sign Out"}
            </button>
        </div>
    )
}

export default Footer
