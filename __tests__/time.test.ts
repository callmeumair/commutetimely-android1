import {addMinutes, formatISO} from 'date-fns';
import {calculateLeaveTime} from '../src/utils/time';

describe('calculateLeaveTime', () => {
  it('subtracts ETA and buffer from arrival time', () => {
    const arrival = new Date('2024-04-01T12:00:00.000Z');
    const etaSeconds = 1800; // 30 minutes
    const bufferMinutes = 10;

    const leave = calculateLeaveTime(
      formatISO(arrival),
      etaSeconds,
      bufferMinutes,
    );
    expect(leave.toISOString()).toBe('2024-04-01T11:20:00.000Z');
  });

  it('never returns a time later than arrival even if buffers are large', () => {
    const now = new Date();
    const arrival = addMinutes(now, 30);
    const etaSeconds = 6000; // 100 minutes – larger than arrival gap
    const leave = calculateLeaveTime(formatISO(arrival), etaSeconds, 30);
    expect(leave.getTime()).toBeLessThanOrEqual(arrival.getTime());
  });
});
