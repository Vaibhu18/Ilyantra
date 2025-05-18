import { FilePlus2, PanelRightClose, PanelRightOpen, Trash } from "lucide-react"
import Link from "next/link"

const ChatHistorySidebar = () => {
    return (
        <div >
            <h1 className="  text-[16px] px-2 font-semibold">Your Chats</h1>
            <div className="mt-3 w-full flex flex-col gap-2">
                <Link href={""} className="flex gap-1 items-center justify-between w-full border-b-[2px] hover:bg-white/10 px-2 py-1.5 hover:rounded-md text-white/60 hover:text-white">
                    <p className=" truncate text-[14.5px] font-medium tracking-[0.3px]">{"vaibhav Lorem ipsum dolor sit amet consectetur adipisicing elit. Saepe, inventore.".slice(0, 30)}{"vaibhav Lorem ipsum dolor sit amet consectetur adipisicing elit. Saepe, inventore.".length > 30 ? "..." : ""}</p>
                    <Trash size={16} className=" hover:text-red-500" />
                </Link>
            </div>
        </div>
    )
}

export default ChatHistorySidebar