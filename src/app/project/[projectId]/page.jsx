import ChatView from '@/components/ChatView'
import React from 'react'

const page = () => {
  return (
    <div className='py-1'>
      <div className='grid grid-cols-1 md:grid-cols-3 gap-2 px-1'>

        <ChatView />

        <div className='h-[93.2vh] col-span-2 border px-1'>
          <div>CodeView</div>

        </div>
      </div>
    </div>
  )
}

export default page