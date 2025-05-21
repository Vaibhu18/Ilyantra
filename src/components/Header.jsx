"use client"
import Image from 'next/image'
import Link from 'next/link'
import { LucideDownload, Menu, Plus, RocketIcon } from "lucide-react"
import { signIn, useSession } from 'next-auth/react'
import { useGlobalContext } from '@/context/GlobalContext'

const Header = () => {
  const { sideBar, toggleSidebar } = useGlobalContext();
  const { data: session } = useSession();

  return (
    <div className='h-[6vh] flex justify-between items-center px-3 md:px-5 border-b'>
      <Link href="/">
        <Image src={"/logo_text.png"} width={100} height={19} alt="logo" className="" />
      </Link>

      <div className='flex gap-2 items-center'>
        {session?.user && session?.user ? <>
          <Image src={session?.user.image} width={80} height={80} alt='' title={session.user.email} className='bg-white w-6 h-6 rounded-full' />
          <button className='bg-white/10 hover:bg-white/20 text-[13px] px-3 py-1 rounded-sm font-medium flex gap-1 items-center cursor-pointer'><LucideDownload size={17} />Export</button>
          <button className='bg-[#0088e3] hover:bg-[#006ee3] text-[13px] px-3 py-1 rounded-sm font-medium flex gap-1 items-center cursor-pointer'><RocketIcon size={17} />Diploy</button>
          {sideBar ? <Plus className=' rotate-45 cursor-pointer' size={25} onClick={toggleSidebar} /> : <Menu onClick={toggleSidebar} size={25} className=' cursor-pointer' />}

        </> : <>
          <button onClick={signIn} className='bg-white/10 hover:bg-white/20 text-[13px] px-3 py-1 rounded-sm font-medium'>Sign In</button>
          <button onClick={signIn} className='bg-[#0088e3] hover:bg-[#006ee3] text-[13px] px-3 py-1 rounded-sm font-medium -tracking-[0.4px]'>Get Started</button>
        </>}
      </div>
    </div>
  )
}

export default Header
// 0088e3