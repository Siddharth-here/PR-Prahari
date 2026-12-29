import { eventType, staticSchema } from "inngest";
import { inngest } from "@/features/inngest/client";

const taskCreated = eventType("app/task.created", {
  schema: staticSchema<{ id: string }>(),
});

export const processTask = inngest.createFunction(
  { id: "process-task", triggers: [taskCreated] },
  async ({ event, step }) => {
    if (!event.is(taskCreated)) {
      throw new Error(`process-task expected app/task.created, received ${event.name}`);
    }

    const result = await step.run("handle-task", async () => {
      return { processed: true, id: event.data.id };
    });

    await step.sleep("pause", "1s");

    return { message: `Task ${event.data.id} complete`, result };
  },
);
