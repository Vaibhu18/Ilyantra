"use client"
import Image from 'next/image'
import Link from 'next/link'
import { LucideDownload, PanelRightClose, PanelRightOpen, RocketIcon } from "lucide-react"
import { useSidebar } from './ui/sidebar'
import { signIn, useSession } from 'next-auth/react'

const Header = () => {
  const { data: session } = useSession();
  const { toggleSidebar } = useSidebar()
  return (
    <div className='h-[6vh] flex justify-between items-center px-5 border-b'>
      <Link href="/">
        <Image src={"/logo_text.png"} width={90} height={18} alt="logo" className="" />
      </Link>

      <div className='flex gap-2 items-center'>
        {session?.user ? <>
          <button className='bg-white/10 hover:bg-white/20 text-[13px] px-3 py-1 rounded-sm font-medium flex gap-1 items-center'><LucideDownload size={17} />Export</button>
          <button className='bg-[#007bff] hover:bg-[#006ee3] text-[13px] px-3 py-1 rounded-sm font-medium flex gap-1 items-center'><RocketIcon size={17} />Diploy</button>
          <h2 title='Open Sidebar' className=' cursor-pointer'><PanelRightClose onClick={toggleSidebar} /></h2>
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