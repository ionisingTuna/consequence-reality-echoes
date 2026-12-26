import {sanitizeErrorEvent} from './monitoring-event.js';

const dsn=import.meta.env.VITE_CONSEQUENCE_REALITY_ECHOES_SENTRY_DSN?.trim();
if(import.meta.env.VITE_CONSEQUENCE_REALITY_ECHOES_SENTRY_ENABLED==='true'&&dsn&&import.meta.env.PROD&&window.location.protocol==='https:'){
 void import('@sentry/browser').then(({init})=>{
  init({
   dsn,
   environment:import.meta.env.VITE_CONSEQUENCE_REALITY_ECHOES_SENTRY_ENVIRONMENT||'production',
   sendDefaultPii:false,
   enableLogs:false,
   tracesSampleRate:0,
   integrations:defaults=>defaults.filter(({name})=>['GlobalHandlers','InboundFilters','Dedupe'].includes(name)),
   beforeSend:event=>sanitizeErrorEvent(event,window.location.origin,new URL(/* @vite-ignore */ '.', import.meta.url).pathname),
  });
 }).catch(()=>{/* Monitoring must never stop the game from loading. */});
}
