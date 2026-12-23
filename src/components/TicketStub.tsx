import { formatRuntime, getEndTime } from '../utils/helpers';
import useNow from '../hooks/useNow';

// The yellow end of a ticket: what time the film finishes if you start it now.
export default function TicketStub({ runtime }: { runtime: number }) {
  const { clock, period } = getEndTime(runtime, useNow());

  return (
    <div className="ticket-stub flex items-center justify-between gap-4 px-7 py-5 lg:flex-col lg:items-start lg:justify-between lg:px-7 lg:py-7">
      <p className="hidden font-semibold lg:block">{formatRuntime(runtime)} long</p>
      <div className="flex flex-1 items-center justify-between gap-4 lg:block lg:flex-none">
        <p className="max-w-[8rem] font-semibold leading-snug lg:mb-2 lg:max-w-none">Start now and it ends at</p>
        <p className="whitespace-nowrap font-display text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">
          {clock}
          {period && <span className="ml-1.5 text-lg font-bold tracking-normal">{period}</span>}
        </p>
      </div>
    </div>
  );
}
