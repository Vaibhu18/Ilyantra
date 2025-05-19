"use client"
import { HelpCircle, LogOut, Settings, Wallet } from 'lucide-react'
import { Button } from './ui/button'
import Image from 'next/image'
import { signOut, useSession } from 'next-auth/react'

const Footer = () => {
    const { data: session } = useSession();
    const user = { name: "vaibhav shinde", email: "Vaibhu86@gmail.com", picture: "https://documents.iplt20.com/ipl/IPLHeadshot2025/2.png" }
    const options = [
        { name: "Settings", icon: Settings },
        { name: "Help Center", icon: HelpCircle },
        { name: "My Subscription", icon: Wallet, path: "/pricing" },]

    return (
        <div>
            <div className='border bg-black rounded-md'>
                {options.map((option, index) => (
                    <Button variant="ghost" key={index} className="w-full flex justify-start my-3 cursor-pointer">
                        <option.icon />
                        {option.name}
                    </Button>
                ))}
                <Button onClick={signOut} variant="ghost" className="w-full flex justify-start my-3 cursor-pointer">
                    <LogOut />
                    Sign Out
                </Button>
            </div>
            <div className="flex gap-3 items-center py-2 px-3 bg-black rounded-md mt-1">
                {session?.user && <Image src={session?.user.image} width={30} height={10} alt="profile" className="bg-white rounded-full" />}
                {session?.user && <div className="leading-5 text-sm font-medium">
                    <p className=' font-semibold text-white/50'>{session?.user.name}</p>
                    <p className='font-semibold'>{session?.user.email}</p>
                </div>}
            </div>
        </div>
    )
}

export default Footer