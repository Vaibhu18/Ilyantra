import { HelpCircle, LogOut, Settings, Wallet } from 'lucide-react'
import React from 'react'
import { Button } from './ui/button'
import { signOut, useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'

const Footer = () => {
    const { data: session } = useSession();
    const options = [
        { name: "Settings", icon: Settings },
        { name: "Help Center", icon: HelpCircle },
        { name: "My Subscription", icon: Wallet, path: "/pricing" },]
    return (
        <div className=" bg-black rounded-md flex flex-col md:gap-2">

            {options.map((option, index) => (
                <Link key={index} href="/" passHref>
                    <Button variant="ghost" className="w-full flex justify-start items-center gap-2 cursor-pointer">
                        <option.icon className="w-4 h-4" />
                        {option.name}
                    </Button>
                </Link>
            ))}
            <Button
                onClick={() => signOut()}
                variant="ghost"
                className="w-full flex justify-start items-center gap-2 cursor-pointer"
            >
                <LogOut className="w-4 h-4" />
                Sign Out
            </Button>

            <div className="flex gap-2 items-center py-2 px-3 bg-black rounded-md">
                {session?.user && (
                    <>
                        <Image
                            src={session.user.image}
                            width={28}
                            height={28}
                            alt="profile"
                            className="w-7 h-7 rounded-full object-cover bg-white"
                        />
                        <div className="leading-5 text-sm font-medium">
                            <p className="font-semibold text-white/70 truncate">{session.user.name}</p>
                            <p className="font-semibold truncate">{session.user.email}</p>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default Footer