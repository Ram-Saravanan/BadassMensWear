import { useState } from 'react'
import { useAdminStore } from '../../store/useAdminStore'
import { cn } from '../../utils'
import toast from 'react-hot-toast'

export default function AdminSupport() {
  const { supportTickets, resolveTicket, addTicketReply } = useAdminStore()

  const [selectedId, setSelectedId] = useState(supportTickets[0]?.id || null)
  const [replyText, setReplyText] = useState('')

  const selectedTicket = supportTickets.find(t => t.id === selectedId)
  const isClosed = selectedTicket?.status === 'Closed'

  const handleResolve = () => {
    resolveTicket(selectedId)
    toast.success('Ticket marked as resolved')
  }

  const handleSend = () => {
    if (!replyText.trim()) return
    addTicketReply(selectedTicket.id, replyText, 'Agent')
    toast.success('Reply sent')
    setReplyText('')
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-on-surface-variant font-medium">
        Customer questions and issues. Open a ticket, reply, then mark it resolved.
      </p>

      <div className="h-[calc(100vh-220px)] min-h-[400px] flex border border-outline-variant/30 bg-white overflow-hidden">
        {/* Ticket list */}
        <div className="w-[280px] shrink-0 border-r border-outline-variant/30 flex flex-col bg-surface-container-lowest">
          <div className="p-4 border-b border-outline-variant/30 bg-white">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-primary">
              Tickets ({supportTickets.filter(t => t.status !== 'Closed').length} open)
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {supportTickets.map(ticket => (
              <div
                key={ticket.id}
                onClick={() => setSelectedId(ticket.id)}
                className={cn(
                  'p-4 border-b border-outline-variant/30 cursor-pointer transition-colors border-l-2',
                  selectedId === ticket.id ? 'bg-white border-l-primary' : 'hover:bg-surface-variant/30 border-l-transparent'
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <p className="text-sm font-bold truncate pr-2 text-primary">{ticket.customer}</p>
                  <span className="text-[10px] text-on-surface-variant whitespace-nowrap">{ticket.date}</span>
                </div>
                <p className="text-xs text-on-surface-variant truncate mb-2">{ticket.subject}</p>
                <span className={cn(
                  'text-[9px] font-bold uppercase px-2 py-0.5 inline-block tracking-wider',
                  ticket.status === 'Open' ? 'bg-red-100 text-red-700' :
                  ticket.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-surface-variant text-on-surface-variant'
                )}>
                  {ticket.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Conversation */}
        <div className="flex-1 min-w-0 flex flex-col bg-white">
          {selectedTicket ? (
            <>
              <div className="p-6 border-b border-outline-variant/30 flex flex-wrap gap-3 justify-between items-start bg-surface-container-lowest/30">
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-primary mb-1">{selectedTicket.subject}</h3>
                  <p className="text-sm text-on-surface-variant">
                    <span className="font-semibold text-primary">{selectedTicket.customer}</span> &bull; {selectedTicket.email} &bull; {selectedTicket.id}
                  </p>
                </div>
                {!isClosed && (
                  <button onClick={handleResolve} className="px-4 py-1.5 bg-primary text-white text-[10px] font-bold uppercase tracking-widest hover:bg-secondary transition-colors">
                    Mark Resolved
                  </button>
                )}
              </div>

              <div className="flex-1 p-6 overflow-y-auto">
                <div className="space-y-6 max-w-3xl mx-auto">
                  {(selectedTicket.messages || []).length === 0 && (
                    <p className="text-sm text-on-surface-variant text-center">No messages yet.</p>
                  )}
                  {(selectedTicket.messages || []).map((msg, i) => (
                    <div key={i} className={`flex gap-4 ${msg.sender === 'Agent' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${msg.sender === 'Agent' ? 'bg-primary text-white' : 'bg-surface-variant text-primary'}`}>
                        {msg.sender === 'Agent' ? 'A' : selectedTicket.customer.charAt(0)}
                      </div>
                      <div className={`p-4 border text-sm shadow-sm ${msg.sender === 'Agent' ? 'bg-primary/5 border-primary/20 text-primary rounded-l-lg rounded-br-lg' : 'bg-surface-container-lowest border-outline-variant/30 text-primary rounded-r-lg rounded-bl-lg'}`}>
                        <p>{msg.text}</p>
                        <span className="text-[10px] text-on-surface-variant block mt-2 text-right">{msg.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 border-t border-outline-variant/30 bg-surface-container-lowest">
                <div className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder={isClosed ? 'This ticket is resolved.' : 'Type your reply...'}
                    className="flex-1 border border-outline-variant/50 p-3 text-sm focus:border-primary focus:outline-none resize-none bg-white"
                    disabled={isClosed}
                  />
                  <button onClick={handleSend} disabled={isClosed} className="shrink-0 bg-primary text-white px-6 py-3 font-semibold text-xs hover:bg-secondary transition-colors disabled:opacity-50">
                    Send
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-on-surface-variant bg-surface-container-lowest">
              <span className="material-symbols-outlined text-[48px] mb-4 opacity-50">inbox</span>
              <p className="text-sm font-semibold uppercase tracking-widest">Select a ticket</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
