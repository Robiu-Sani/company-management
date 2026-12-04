'use client';

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowLeft,
  CheckCheck,
  ImagePlus,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Send,
  Smile,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getConversation,
  getRecentContacts,
  LocalContact,
  LocalMessage,
  pruneLocalMessages,
  saveLocalMessage,
} from '@/app/utils/message-store';

type Person = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
};
type RelayMessage = {
  id: string;
  senderId: string;
  recipientId: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  senderAvatar: string;
  recipientName: string;
  text: string;
  imageData: string;
  createdAt: string;
};

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}
function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  );
}
function localContact(
  ownerId: string,
  peer: Person,
  lastMessageAt: string,
): LocalContact {
  return {
    ownerId,
    peerId: peer.id,
    name: peer.name,
    email: peer.email,
    phone: peer.phone,
    avatar: peer.avatar,
    lastMessageAt,
  };
}

function LinkedText({ text }: { text: string }) {
  const parts = text.split(
    /([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|\+?\d[\d\s().-]{5,}\d)/gi,
  );
  return (
    <>
      {parts.map((part, index) => {
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(part))
          return (
            <a
              key={index}
              href={`mailto:${part}`}
              className="underline underline-offset-2 hover:opacity-70"
            >
              {part}
            </a>
          );
        const digits = part.replace(/\D/g, '');
        if (digits.length >= 7 && /^[+\d(][\d\s().-]+\d$/.test(part))
          return (
            <a
              key={index}
              href={`tel:${part.replace(/[^+\d]/g, '')}`}
              className="underline underline-offset-2 hover:opacity-70"
            >
              {part}
            </a>
          );
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

export function Messenger({ embedded = false }: { embedded?: boolean }) {
  const [me, setMe] = useState<{
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar: string;
  } | null>(null);
  const [contacts, setContacts] = useState<Person[]>([]);
  const [recent, setRecent] = useState<LocalContact[]>([]);
  const [selected, setSelected] = useState<Person | null>(null);
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [search, setSearch] = useState('');
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [draggingImage, setDraggingImage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [mobileConversation, setMobileConversation] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const deepLinkHandled = useRef(false);

  const refreshRecents = useCallback(async (ownerId: string) => {
    try {
      setRecent(await getRecentContacts(ownerId));
    } catch {
      /* IndexedDB can be disabled by browser privacy settings. */
    }
  }, []);

  const loadConversation = useCallback(
    async (ownerId: string, peerId: string) => {
      try {
        setMessages(await getConversation(ownerId, peerId));
      } catch {
        toast.error('Could not open local message history in this browser.');
      }
    },
    [],
  );

  useEffect(() => {
    let disposed = false;
    const controller = new AbortController();
    const initialize = async () => {
      try {
        const response = await fetch(
          `/api/messages/contacts${search ? `?search=${encodeURIComponent(search)}` : ''}`,
          { cache: 'no-store', signal: controller.signal },
        );
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not load contacts');
        if (disposed) return;
        setMe(result.data.currentUser);
        setContacts(result.data.contacts);
        if (!deepLinkHandled.current) {
          deepLinkHandled.current = true;
          const params = new URLSearchParams(window.location.search);
          const contactId = params.get('contact');
          const contact = result.data.contacts.find((person: Person) => person.id === contactId);
          if (contact) {
            setSelected(contact);
            setMobileConversation(true);
            if (params.get('compose') === 'meal')
              setText(`Hi ${contact.name}, please let me know your meal preference while you are on break.`);
          }
        }
        await pruneLocalMessages();
        await refreshRecents(result.data.currentUser.id);
      } catch (error) {
        if (
          !disposed &&
          !(error instanceof DOMException && error.name === 'AbortError')
        )
          toast.error(
            error instanceof Error ? error.message : 'Could not load messages',
          );
      } finally {
        if (!disposed) setLoading(false);
      }
    };
    const timer = window.setTimeout(() => void initialize(), search ? 220 : 0);
    return () => {
      disposed = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [search, refreshRecents]);

  useEffect(() => {
    if (!me || !selected) {
      setMessages([]);
      return;
    }
    void loadConversation(me.id, selected.id);
  }, [me, selected, loadConversation]);

  useEffect(() => {
    if (!me) return;
    let closed = false;
    let running = false;
    const poll = async () => {
      if (running || closed) return;
      running = true;
      try {
        const response = await fetch('/api/messages/relay', {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(
            result.message || 'Message connection was interrupted',
          );
        const incoming = result.data as RelayMessage[];
        const savedIds: string[] = [];
        for (const message of incoming) {
          const peer: Person = {
            id: message.senderId,
            name: message.senderName,
            email: message.senderEmail,
            phone: message.senderPhone,
            avatar: message.senderAvatar,
          };
          const local: LocalMessage = {
            ...message,
            ownerId: me.id,
            peerId: message.senderId,
          };
          await saveLocalMessage(
            local,
            localContact(me.id, peer, message.createdAt),
          );
          savedIds.push(message.id);
        }
        if (savedIds.length) {
          await fetch('/api/messages/relay', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'ack', ids: savedIds }),
          });
          await refreshRecents(me.id);
          if (
            selected &&
            incoming.some((message) => message.senderId === selected.id)
          )
            await loadConversation(me.id, selected.id);
        }
      } catch {
        /* Poll again on the next interval; unsaved relays remain available. */
      } finally {
        running = false;
      }
    };
    void poll();
    const timer = window.setInterval(() => void poll(), 2500);
    return () => {
      closed = true;
      window.clearInterval(timer);
    };
  }, [me, selected, loadConversation, refreshRecents]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const visibleContacts = useMemo(() => {
    const rank = new Map(recent.map((item, index) => [item.peerId, index]));
    return [...contacts].sort((a, b) => {
      const ar = rank.get(a.id);
      const br = rank.get(b.id);
      if (ar !== undefined && br !== undefined) return ar - br;
      if (ar !== undefined) return -1;
      if (br !== undefined) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [contacts, recent]);

  async function chooseContact(contact: Person) {
    setSelected(contact);
    setMobileConversation(true);
    if (me) await loadConversation(me.id, contact.id);
  }

  async function onImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    selectImage(file);
  }

  function selectImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Choose an image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Images must be 4 MB or smaller.');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function fileAsDataUrl(file: File) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('Could not read image'));
      reader.onerror = () => reject(new Error('Could not read image'));
      reader.readAsDataURL(file);
    });
  }

  async function send(event?: FormEvent) {
    event?.preventDefault();
    if (!me || !selected || sending || (!text.trim() && !imageFile)) return;
    setSending(true);
    try {
      const imageData = imageFile ? await fileAsDataUrl(imageFile) : '';
      const response = await fetch('/api/messages/relay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: selected.id,
          text: text.trim(),
          imageData,
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not send message');
      const relay = result.data as RelayMessage;
      const local: LocalMessage = {
        ...relay,
        ownerId: me.id,
        peerId: selected.id,
      };
      await saveLocalMessage(
        local,
        localContact(me.id, selected, relay.createdAt),
      );
      setMessages((previous) =>
        [...previous, local].sort((a, b) =>
          a.createdAt.localeCompare(b.createdAt),
        ),
      );
      await refreshRecents(me.id);
      setText('');
      setImageFile(null);
      setImagePreview('');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Message could not be sent',
      );
    } finally {
      setSending(false);
    }
  }

  function personAvatar(
    person: Pick<Person, 'name' | 'avatar'>,
    size = 'size-11',
  ) {
    return (
      <div
        className={`${size} grid shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 text-sm font-bold text-emerald-800`}
      >
        {person.avatar ? (
          <img src={person.avatar} alt="" className="size-full object-cover" />
        ) : (
          initials(person.name)
        )}
      </div>
    );
  }

  return (
    <main
      className={`mx-auto flex ${embedded ? 'h-[calc(100dvh-9rem)] md:h-[calc(100dvh-4rem)]' : 'h-[100dvh]'} max-w-[1500px] flex-col p-0 sm:p-4 lg:p-6`}
    >
      <section className="bg-card flex min-h-0 flex-1 overflow-hidden border-y shadow-xl sm:rounded-xl sm:border">
        <aside
          className={`${mobileConversation ? 'hidden' : 'flex'} bg-background w-full shrink-0 flex-col border-r sm:flex sm:w-[320px] lg:w-[370px]`}
        >
          <header className="flex items-center gap-3 border-b bg-emerald-700 px-4 py-4 text-white">
            <div className="grid size-10 place-items-center rounded-full bg-white/15">
              <MessageCircle className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Messages</p>
              <p className="text-xs text-emerald-100">
                Private chats · stored on this device
              </p>
            </div>
            <span
              className="size-2 rounded-full bg-emerald-300"
              title="Live connection"
            />
          </header>
          <div className="border-b p-3">
            <label className="relative block">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search people"
                className="bg-muted/70 h-10 w-full rounded-xl pr-3 pl-9 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </label>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <p className="text-muted-foreground p-6 text-center text-sm">
                Loading contacts…
              </p>
            ) : visibleContacts.length ? (
              visibleContacts.map((contact) => {
                const cached = recent.find(
                  (item) => item.peerId === contact.id,
                );
                return (
                  <button
                    key={contact.id}
                    onClick={() => void chooseContact(contact)}
                    className={`hover:bg-muted/60 flex w-full items-center gap-3 border-b px-4 py-3 text-left transition ${selected?.id === contact.id ? 'bg-emerald-50 dark:bg-emerald-950/20' : ''}`}
                  >
                    {personAvatar(contact)}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {contact.name}
                      </span>
                      <span className="text-muted-foreground block truncate text-xs">
                        {contact.email ||
                          contact.phone ||
                          'Start a conversation'}
                      </span>
                    </span>
                    {cached && (
                      <span className="text-muted-foreground text-[10px]">
                        {formatTime(cached.lastMessageAt)}
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center">
                <MessageCircle className="text-muted-foreground/40 mx-auto size-8" />
                <p className="mt-3 text-sm font-medium">No people found</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Try another name, email, or phone number.
                </p>
              </div>
            )}
          </div>
          <footer className="text-muted-foreground border-t px-4 py-3 text-[11px] leading-5">
            Message history stays in this browser for 30 days. Images are saved
            in your local browser storage.
          </footer>
        </aside>

        <section
          className={`${mobileConversation ? 'flex' : 'hidden'} min-w-0 flex-1 flex-col bg-[#efeae2] sm:flex dark:bg-[#101a20]`}
        >
          {selected ? (
            <>
              <header className="bg-background z-10 flex min-h-[68px] items-center gap-3 border-b px-3 sm:px-5">
                <button
                  onClick={() => setMobileConversation(false)}
                  className="hover:bg-muted grid size-9 place-items-center rounded-full sm:hidden"
                  aria-label="Back to contacts"
                >
                  <ArrowLeft className="size-5" />
                </button>
                {personAvatar(selected, 'size-10')}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{selected.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {selected.email || selected.phone || 'Message securely'}
                  </p>
                </div>
                {selected.phone && (
                  <a
                    href={`tel:${selected.phone.replace(/[^+\d]/g, '')}`}
                    title="Call"
                    className="hover:bg-muted grid size-10 place-items-center rounded-full text-emerald-700"
                  >
                    <Phone className="size-5" />
                  </a>
                )}
                {selected.email && (
                  <a
                    href={`mailto:${selected.email}`}
                    title="Email"
                    className="hover:bg-muted grid size-10 place-items-center rounded-full text-emerald-700"
                  >
                    <Mail className="size-5" />
                  </a>
                )}
              </header>
              <div className="flex-1 space-y-2 overflow-y-auto px-3 py-5 sm:px-7">
                {messages.length === 0 && (
                  <div className="bg-background/90 mx-auto mt-12 max-w-xs rounded-2xl px-5 py-4 text-center shadow-sm">
                    <MessageCircle className="mx-auto size-6 text-emerald-700" />
                    <p className="mt-2 text-sm font-semibold">
                      Start a private conversation
                    </p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      Messages are delivered live and saved in your browser.
                    </p>
                  </div>
                )}
                {messages.map((message) => {
                  const outgoing = message.senderId === me?.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${outgoing ? 'justify-end' : 'justify-start'}`}
                    >
                      <article
                        className={`max-w-[88%] rounded-2xl px-3 py-2 shadow-sm sm:max-w-[72%] ${outgoing ? 'rounded-tr-sm bg-[#d9fdd3] text-slate-900 dark:bg-emerald-900 dark:text-white' : 'bg-background text-foreground rounded-tl-sm'}`}
                      >
                        {message.imageData?.startsWith('data:image/') && (
                          <a
                            href={message.imageData}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <img
                              src={message.imageData}
                              alt="Shared image"
                              className="mb-2 max-h-72 max-w-full rounded-xl object-contain"
                            />
                          </a>
                        )}
                        {message.text && (
                          <p className="text-[14px] leading-5 break-words whitespace-pre-wrap">
                            <LinkedText text={message.text} />
                          </p>
                        )}
                        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">
                          {formatTime(message.createdAt)}
                          {outgoing && (
                            <CheckCheck className="size-3.5 text-sky-600" />
                          )}
                        </div>
                      </article>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>
              <form
                onSubmit={send}
                className="bg-background border-t p-2 sm:p-3"
              >
                {imagePreview && (
                  <div className="bg-muted mb-2 flex items-center gap-3 rounded-xl p-2">
                    <img
                      src={imagePreview}
                      alt="Image preview"
                      className="size-14 rounded-lg object-cover"
                    />
                    <span className="flex-1 truncate text-xs">
                      {imageFile?.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview('');
                      }}
                      className="hover:bg-background grid size-8 place-items-center rounded-full"
                      aria-label="Remove image"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                )}
                <div className="flex items-end gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    className="hover:bg-muted grid size-10 shrink-0 place-items-center rounded-full text-emerald-700"
                    aria-label="Attach image"
                  >
                    <ImagePlus className="size-5" />
                  </button>
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={onImage}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setText(
                        (value) =>
                          `${value}${value && !value.endsWith(' ') ? ' ' : ''}🙂`,
                      )
                    }
                    className="text-muted-foreground hover:bg-muted hidden size-10 shrink-0 place-items-center rounded-full sm:grid"
                    aria-label="Add emoji"
                  >
                    <Smile className="size-5" />
                  </button>
                  <textarea
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    onDragOver={(event) => { event.preventDefault(); setDraggingImage(true); }}
                    onDragLeave={() => setDraggingImage(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDraggingImage(false);
                      selectImage(event.dataTransfer.files[0]);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        void send();
                      }
                    }}
                    placeholder="Type a message"
                    rows={1}
                    maxLength={4000}
                    className={`bg-muted/70 max-h-32 min-h-10 flex-1 resize-y rounded-2xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500/25 ${draggingImage ? 'ring-2 ring-emerald-500/40' : ''}`}
                  />
                  <button
                    disabled={sending || (!text.trim() && !imageFile)}
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-700 text-white transition hover:bg-emerald-800 disabled:opacity-40"
                    aria-label="Send message"
                  >
                    {sending ? (
                      <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    ) : (
                      <Send className="size-4" />
                    )}
                  </button>
                </div>
                <p className="text-muted-foreground mt-1 px-2 text-[10px]">
                  Up to 4 MB per image · Email and phone numbers open your
                  device apps
                </p>
              </form>
            </>
          ) : (
            <div className="hidden flex-1 flex-col items-center justify-center text-center sm:flex">
              <div className="grid size-20 place-items-center rounded-full bg-emerald-700 text-white shadow-lg">
                <MessageCircle className="size-9" />
              </div>
              <h2 className="mt-5 text-2xl font-light">Your messages</h2>
              <p className="text-muted-foreground mt-2 max-w-sm text-sm">
                Choose someone to start a conversation. New messages are
                delivered while this page is open.
              </p>
              <p className="bg-background/80 text-muted-foreground mt-5 rounded-full px-4 py-2 text-xs">
                Messages and images stay on this device for 30 days
              </p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
