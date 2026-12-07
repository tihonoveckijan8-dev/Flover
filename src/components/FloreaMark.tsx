export function FloreaMark({className=''}:{className?:string}) {
 return <svg className={className} width="36" height="40" viewBox="0 0 36 40" fill="none" aria-hidden="true"><g stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round"><path d="M17.4 36.4c1.7-8.2 2-14.6.8-20.8"/><path d="M18.5 25.2C11 22.4 9.7 13 14.3 5.2c4.6 4.4 7 11.8 4.2 20Z"/><path d="M17.8 26C10.4 26.8 4.6 20.7 4 13.3c7 .6 12.8 5 13.8 12.7Z"/><path d="M19 25c-1.7-8.2.2-15.5 8.8-20-1 8.4-3.6 15.5-8.8 20Z"/><path d="M18.8 29.9c.9-8.1 5.5-13 13.5-14.4-2.2 8.1-6.9 13.8-13.5 14.4Z"/><path d="m9.4 19.3 8.5 8.4M19 29.5l8-9.5" opacity=".7"/></g></svg>;
}
export function Wordmark(){return <span className="wordmark"><FloreaMark/><span>Florea</span></span>}
