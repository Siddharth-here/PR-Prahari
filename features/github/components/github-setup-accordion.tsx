import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function GithubSetupAccordion() {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="org-repo">
        <AccordionTrigger>
          Why don&apos;t I see my organization&apos;s repo?
        </AccordionTrigger>
        <AccordionContent>
          Organization repositories appear only after the GitHub App is installed
          on that organization and the repo is included in the installation
          access list. If you requested installation as a member, an admin still
          needs to approve it. After approval, open Configure on GitHub and add
          the missing repository.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="new-repo">
        <AccordionTrigger>
          How do I grant access to a newly created repo?
        </AccordionTrigger>
        <AccordionContent>
          If the app is limited to selected repositories, GitHub does not add new
          repos automatically. Open Configure on GitHub, choose the account or
          organization, and add the new repository to the installation. Then
          return to Repositories and sync it.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
