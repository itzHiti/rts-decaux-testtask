import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { addComment, updateStatus, updateAssignee, uploadAttachment } from './actions'

export type Params = { params: Promise<{ id: string }> }

export default async function TicketPage({ params }: Params) {
  const { id } = await params
  const supabase = await createClient()

  const { data: ticket, error } = await supabase
    .from('tickets')
    .select(`
      *,
      created_by_profile:profiles!created_by(*),
      assigned_to_profile:profiles!assigned_to(*)
    `)
    .eq('id', id)
    .single()

  if (error || !ticket) {
    notFound()
  }

  const { data: comments } = await supabase
    .from('comments')
    .select('*, author:profiles(*)')
    .eq('ticket_id', id)
    .order('created_at', { ascending: true })

  const { data: attachments } = await supabase
    .from('ticket_attachments')
    .select('*, uploader:profiles!uploaded_by(*)')
    .eq('ticket_id', id)
    .order('created_at', { ascending: true })

  const { data: { user } } = await supabase.auth.getUser()
  const currentUserId = user?.id

  const { data: currentUserProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', currentUserId)
    .single()

  const isAdmin = currentUserProfile?.role === 'admin'
  const isOwner = ticket.created_by === currentUserId

  let allProfiles = []
  if (isAdmin) {
    const { data } = await supabase.from('profiles').select('*')
    allProfiles = data || []
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* тикет */}
      <div className="bg-white p-6 rounded shadow">
        <div className="flex justify-between items-start">
            <h1 className="text-3xl font-bold mb-2">{ticket.title}</h1>
            <span className={`px-2 py-1 rounded text-sm font-bold 
                ${ticket.status === 'open' ? 'bg-green-100 text-green-800' : 
                  ticket.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' : 
                  'bg-gray-100 text-gray-800'}`}>
                {ticket.status.toUpperCase()}
            </span>
        </div>
        <div className="text-gray-600 mb-4 whitespace-pre-wrap">{ticket.description}</div>
        
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-500 border-t pt-4">
            <div>
                <p>Created by: {(ticket.created_by_profile as any)?.full_name || 'Unknown'}</p>
                <p>Date: {new Date(ticket.created_at).toLocaleString()}</p>
                <p>Priority: {ticket.priority}</p>
            </div>
            <div>
                <p>Assigned to: {(ticket.assigned_to_profile as any)?.full_name || 'Unassigned'}</p>
            </div>
        </div>

        {/* панель управления для админов */}
        <div className="mt-6 p-4 bg-gray-50 rounded border">
            <h3 className="font-bold mb-2">Actions</h3>
            <div className="flex flex-wrap gap-4">
                {(isOwner || isAdmin) && (
                    <form action={updateStatus} className="flex gap-2 items-center">
                        <input type="hidden" name="ticket_id" value={ticket.id} />
                        <select name="status" defaultValue={ticket.status} className="border rounded p-1">
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="done">Done</option>
                        </select>
                        <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm">Update Status</button>
                    </form>
                )}
                
                {isAdmin && (
                    <form action={updateAssignee} className="flex gap-2 items-center">
                         <input type="hidden" name="ticket_id" value={ticket.id} />
                         <select name="assigned_to" defaultValue={ticket.assigned_to || ''} className="border rounded p-1">
                            <option value="">Unassigned</option>
                            {allProfiles.map(p => (
                                <option key={p.id} value={p.id}>{p.full_name || p.email}</option>
                            ))}
                         </select>
                         <button className="bg-purple-600 text-white px-3 py-1 rounded text-sm">Assign</button>
                    </form>
                )}
            </div>
        </div>
      </div>

      {/* вложки */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-bold mb-4">Attachments</h2>
        <ul className="space-y-2 mb-4">
            {attachments?.map(file => (
                <li key={file.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <a href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/tickets/${file.storage_path}`} target="_blank" className="text-blue-600 hover:underline">
                        {file.file_name}
                    </a>
                    <span className="text-xs text-gray-400">by {(file.uploader as any)?.full_name}</span>
                </li>
            ))}
            {attachments?.length === 0 && <p className="text-gray-500 text-sm">No attachments.</p>}
        </ul>
        
        <form action={uploadAttachment} className="flex gap-2 items-center">
            <input type="hidden" name="ticket_id" value={ticket.id} />
            <input type="file" name="file" required className="text-sm" />
            <button className="bg-gray-600 text-white px-3 py-1 rounded text-sm">Upload</button>
        </form>
      </div>

      {/* коммы */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-bold mb-4">Comments</h2>
        <div className="space-y-4 mb-6">
            {comments?.map((comment) => (
                <div key={comment.id} className="border-b pb-2">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span className="font-bold text-gray-700">{(comment.author as any)?.full_name}</span>
                        <span>{new Date(comment.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-gray-800">{comment.body}</p>
                </div>
            ))}
             {comments?.length === 0 && <p className="text-gray-500 text-sm">No comments yet.</p>}
        </div>

        <form action={addComment} className="flex flex-col gap-2">
             <input type="hidden" name="ticket_id" value={ticket.id} />
             <textarea name="body" rows={3} placeholder="Add a comment..." required className="border rounded p-2 w-full"></textarea>
             <button className="bg-green-600 text-white px-4 py-2 rounded self-end">Send Comment</button>
        </form>
      </div>
    </div>
  )
}
