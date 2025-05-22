import ChatView from '@/components/ChatView'
import CodeView from '@/components/CodeView'
import React from 'react'

const page = () => {
  return (
    <div className='py-1'>
      <div className='grid grid-cols-1 md:grid-cols-3 gap-2 px-1'>

        <ChatView />

        <div className='h-[93vh] col-span-2 border px-1'>
          <CodeView />

        </div>
      </div>
    </div>
  )
}

export default page