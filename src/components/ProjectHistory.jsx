import { Trash } from 'lucide-react'
import React from 'react'

const ProjectHistory = () => {
    return (
        <>
            <p className="p-2 text-[14px] font-medium text-white/50">No Previous conversations</p>

            <div className="mb-1 flex items-center justify-between gap-1 border-b-[2px] hover:bg-white/10 px-2 py-1.5 hover:rounded-md text-white/60 hover:text-white">
                <div className="truncate text-[14.5px] font-medium tracking-[0.3px] cursor-pointer">
                    Create a todo app
                </div>
                <Trash size={16} className=" hover:text-red-500 cursor-pointer" />
            </div>
        </>
    )
}

export default ProjectHistory