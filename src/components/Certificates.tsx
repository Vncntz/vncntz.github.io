import { ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useId, useState } from 'react'
import { credentials, type Credential } from '../data/experience'
import { resolveAsset } from '../lib/media'
import { snappy } from '../lib/motion'
import { Dialog } from './Dialog'

/** Small pictures of the certificates. Each one opens in full, with a link to check it. */
export function Certificates() {
  const [open, setOpen] = useState<Credential | null>(null)
  const close = useCallback(() => setOpen(null), [])

  return (
    <>
      <ul id="certificates" className="flex scroll-mt-28 flex-wrap gap-x-8 gap-y-5" aria-label="Certifications">
        {credentials.map((credential) => (
          <li key={credential.title}>
            <motion.button
              type="button"
              onClick={() => setOpen(credential)}
              whileTap={{ scale: 0.97 }}
              transition={snappy}
              className="group flex items-center gap-4 rounded-xl text-left"
            >
              <img
                src={resolveAsset(credential.imageUrl)}
                alt=""
                width={1595}
                height={1233}
                className="w-[5.5rem] rounded-md shadow-[0_0_0_1px_var(--line-strong)] transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-[1.04]"
              />
              <span className="leading-snug">
                <span className="block font-medium">{credential.title}</span>
                <span className="block text-[0.9375rem] text-ink-2">{credential.detail}</span>
                <span className="block text-[0.9375rem] text-ink-3">{credential.issued}</span>
              </span>
            </motion.button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {open && <CertificateModal key={open.title} credential={open} onClose={close} />}
      </AnimatePresence>
    </>
  )
}

function CertificateModal({ credential, onClose }: { credential: Credential; onClose: () => void }) {
  const titleId = useId()
  return (
    <Dialog labelledBy={titleId} onClose={onClose} className="max-w-[min(56rem,calc((100svh-13rem)*1.2936))]">
      <img
        src={resolveAsset(credential.imageUrl)}
        alt={`${credential.title} certificate`}
        width={1595}
        height={1233}
        className="h-auto w-full rounded-[1.125rem] shadow-[0_40px_120px_rgb(0_0_0/0.6)]"
      />
      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 [--bg:#000] [--ink:#f5f5f7]">
        <div>
          <h2 id={titleId} className="text-[clamp(1.375rem,2.6vw,1.875rem)] leading-tight tracking-[-0.03em]">
            {credential.title}
          </h2>
          <p className="mt-1 text-white/72">
            Issued {credential.issued}. Valid until {credential.expires}.
          </p>
        </div>
        <a href={credential.verify.href} target="_blank" rel="noreferrer" className="button button-solid">
          {credential.verify.label}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </Dialog>
  )
}
