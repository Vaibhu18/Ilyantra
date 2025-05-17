"use client"
import { HelpCircle, LogOut, Settings, Wallet } from 'lucide-react'
import { Button } from './ui/button'
import { useContext } from 'react'
import userContext from '@/context/userContext'
import Image from 'next/image'

const Footer = () => {

    const options = [
        { name: "Settings", icon: Settings },
        { name: "Help Center", icon: HelpCircle },
        { name: "My Subscription", icon: Wallet, path: "/pricing" },
        { name: "Sign Out", icon: LogOut }]

    const { userDetail, setUserDetail } = useContext(userContext)

    return (
        <div>
            <div className=''>
                {options.map((option, index) => (
                    <Button variant="ghost" key={index} className="w-full flex justify-start my-3">
                        <option.icon />
                        {option.name}
                    </Button>
                ))}

            </div>
            {userDetail !== undefined && <div className='flex gap-1 items-center border py-1 bg-white/5 rounded-md'>
                <Image src={userDetail.picture} width={30} height={30} alt='' className=' rounded-full' />
                <div className='leading-4 w-full'>
                    <p className='text-[14px] font-semibold'>{userDetail.name}</p>
                    <p className='text-[14px] truncate'>{userDetail.email}</p>
                </div>
            </div>}
        </div>
    )
}

export default Footer