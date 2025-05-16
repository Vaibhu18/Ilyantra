import { HelpCircle, LogOut, Settings, Wallet } from 'lucide-react'
import { Button } from './ui/button'

const Footer = () => {

    const options = [
        { name: "Settings", icon: Settings },
        { name: "Help Center", icon: HelpCircle },
        { name: "My Subscription", icon: Wallet, path: "/pricing" },
        { name: "Sign Out", icon: LogOut }]

    return (
        <div className='p-5'>
            {options.map((option, index) => (
                <Button variant="ghost" key={index} className="w-full flex justify-start my-3">
                    <option.icon />
                    {option.name}
                </Button>
            ))}
        </div>
    )
}

export default Footer