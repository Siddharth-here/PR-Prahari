import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PERMISSIONS = [
  { name: "Pull requests", access: "Read & write" },
  { name: "Contents", access: "Read" },
  { name: "Metadata", access: "Read" },
] as const;

const WEBHOOKS = ["pull_request", "installation"] as const;

export function GithubPermissionsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Permissions & webhooks</CardTitle>
        <CardDescription>
          Exact GitHub App scopes used to read diffs and post review comments.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Permission</TableHead>
              <TableHead>Access</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PERMISSIONS.map((permission) => (
              <TableRow key={permission.name}>
                <TableCell>{permission.name}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{permission.access}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="space-y-2">
          <p className="text-sm font-medium">Subscribed webhooks</p>
          <div className="flex flex-wrap gap-2">
            {WEBHOOKS.map((event) => (
              <Badge key={event} variant="outline">
                {event}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
