'use client';
import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import {FloatingInput,FloatingTextarea} from './ui/FloatingField';
import {Check as UiCheck} from './ui/Check';
export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [working, setWorking] = useState(false);
  const [status, setStatus] = useState('');
  const [done, setDone] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (working) return;
    setWorking(true); setStatus('');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, message, consent }) });
      const result = await res.json();
      if (!res.ok) throw Error(result.error || 'Не удалось отправить сообщение');
      setDone(true); setStatus(result.message);
      setName(''); setEmail(''); setMessage(''); setConsent(false);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Попробуйте ещё раз.'); }
    finally { setWorking(false); }
  }
  return <div className="contact-form-wrap"><span className="eyebrow">Для связи</span><h3>Задайте вопрос флористу</h3><p>О составе букета, доставке или вашем заказе. Сообщение сохранится в ателье.</p>
    {done ? <div className="contact-sent" role="status"><Check size={18}/><span>{status}</span><button type="button" onClick={() => { setDone(false); setStatus(''); }}>Написать ещё</button></div> :
    <form className="contact-form" onSubmit={submit}>
      <FloatingInput label="Как к вам обращаться" autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)}/>
      <FloatingInput label="Электронная почта" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/>
      <FloatingTextarea label="Ваш вопрос" required minLength={10} maxLength={2000} rows={4} value={message} onChange={e=>setMessage(e.target.value)}/>
      <UiCheck required checked={consent} onChange={setConsent} label="Согласен на обработку имени и адреса почты для ответа на обращение."/>
      {status && <span role="alert" className="form-error">{status}</span>}
      <button type="submit" className="button-sand" disabled={working}>{working?'Сохраняем…':'Отправить вопрос'}<ArrowUpRight size={15}/></button>
    </form>}
  </div>;
}
