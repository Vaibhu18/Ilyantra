"use client"
import Image from 'next/image'
import { useSidebar } from './ui/sidebar';
import { useContext } from 'react';
import userContext from '@/context/userContext';
import { LucideDownload, RocketIcon, User2Icon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { userLoginContext } from '@/context/userLoginContext';
import SignInDialog from './SignInDialog';

const Header = () => {
    const router = useRouter();
    const { toggleSidebar } = useSidebar();
    const { userDetail, setUserDetail } = useContext(userContext);
    const { openDialog, setOpenDialog } = useContext(userLoginContext);

    const handleLogin = () => {
        setOpenDialog(true);
    }

    return (
        <div className='h-[6vh] flex justify-between items-center px-5'>
            <Image onClick={() => router.push("/")} src={"/logo_text.png"} width={120} height={20} alt='logo' className=' cursor-pointer' />
            <div className='flex gap-2 items-center'>
                {userDetail ? <>
                    <button className='bg-white/10 hover:bg-white/20 text-xs font-medium px-2.5 py-1.5 rounded-md flex gap-1 items-center'><LucideDownload size={18} />Export</button>
                    <button className='bg-blue-500 hover:bg-blue-600 text-xs font-medium px-2.5 py-1.5 rounded-md flex gap-1 items-center'><RocketIcon size={18} />Deploy</button>
                    <Image onClick={toggleSidebar} src={userDetail.picture} width={30} height={30} alt='' className='rounded-full cursor-pointer' />
                </> : <>
                    <button onClick={handleLogin} className='bg-white/10 hover:bg-white/20 text-xs font-medium px-2.5 py-1.5 rounded-md'>Sign In</button>
                    <button onClick={handleLogin} className='bg-blue-500 hover:bg-blue-600 text-xs font-medium px-2.5 py-1.5 rounded-md'>Get Started</button>
                </>}
            </div>
        </div>
    )
}

export default Header