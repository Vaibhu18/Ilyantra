import ChatView from "@/components/ChatView"

const ProjectSpace = () => {
    return (
        <div className='py-1'>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-2 px-1'>
                <ChatView />
                <div className=' col-span-2 border'>

                </div>
            </div>
        </div>
    )
}

export default ProjectSpace