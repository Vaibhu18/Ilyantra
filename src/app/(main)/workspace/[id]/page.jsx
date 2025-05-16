import React from 'react'

const Workspace = () => {
    return (
        <div className='border border-red-600 h-[94vh] w-full grid grid-cols-1 md:grid-cols-3 gap-10'>
            <div className=''>
                <div>ChatView</div>
            </div>
            <div>CodeView</div>
        </div>
    )
}

export default Workspace