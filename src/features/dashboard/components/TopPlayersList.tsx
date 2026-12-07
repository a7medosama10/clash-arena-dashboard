import { Link } from 'react-router-dom'
import { ROUTES } from '@/core/config/routes'
import type { TopPlayerPoint } from '@/features/dashboard/types'

export function TopPlayersList({ data }: { data: TopPlayerPoint[] }) {
  return (
    <div className="flex flex-col gap-1">
      {data.map((player, index) => (
        <Link
          key={player.userId}
          to={ROUTES.userDetail(player.userId)}
          className="hover:bg-accent flex items-center justify-between rounded-md px-2 py-1.5 text-sm"
        >
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground w-4 tabular-nums">{index + 1}</span>
            <span className="font-medium">{player.userName}</span>
          </div>
          <span className="text-muted-foreground tabular-nums">
            {player.wins}W – {player.losses}L
          </span>
        </Link>
      ))}
    </div>
  )
}
