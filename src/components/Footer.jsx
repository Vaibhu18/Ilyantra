"use client"
import { HelpCircle, LogOut, Settings, Wallet } from 'lucide-react'
import { Button } from './ui/button'
import Image from 'next/image'

const Footer = () => {
    const user = { name: "vaibhav shinde", email: "Vaibhu86@gmail.com", picture: "https://documents.iplt20.com/ipl/IPLHeadshot2025/2.png" }
    const options = [
        { name: "Settings", icon: Settings },
        { name: "Help Center", icon: HelpCircle },
        { name: "My Subscription", icon: Wallet, path: "/pricing" },
        { name: "Sign Out", icon: LogOut }]

    return (
        <div>
            <div className='border bg-black rounded-md'>
                {options.map((option, index) => (
                    <Button variant="ghost" key={index} className="w-full flex justify-start my-3">
                        <option.icon />
                        {option.name}
                    </Button>
                ))}

            </div>
            <div className="flex gap-3 items-center py-2 px-3 bg-black rounded-md mt-1">
                <Image src={user.picture} width={30} height={10} alt="profile" className="bg-white rounded-full" />
                <div className="leading-5 text-sm font-medium">
                    <p className=' font-semibold text-white/50'>{user.name}</p>
                    <p className='font-semibold'>{user.email}</p>
                </div>
            </div>
        </div>
    )
}

export default Footer