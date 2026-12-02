import type { FiveWeaveRoomView } from '@five-weave/protocol'
import type { LobbySeat } from '../types.ts'

/** Assentos do lobby como as telas os desenham (a ordem de entrada é a do servidor). */
export const lobbySeats = (room: FiveWeaveRoomView): LobbySeat[] =>
  room.seats.map((s) => ({
    id: s.seat,
    team: s.profile,
    kind: s.kind,
    name: s.name,
    joined: true,
    host: s.seat === room.host,
    away: s.presence === 'away',
  }))
