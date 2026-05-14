import { useParams } from "next/navigation"

// Reads the `userId` segment from the URL (the auth UUID prefix on every
// workspace route: `/[userId]/workspace/[workspaceId]/...`).
export const useUserId = () => {
    const params = useParams()
    return params.userId as string | undefined
}
