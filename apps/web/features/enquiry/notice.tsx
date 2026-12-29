import { retentionDays } from "./model";

// The public image opts in at build time. Local and test builds keep their
// existing warnings even when the local intake service is available.
export const liveIntake = process.env.NEXT_PUBLIC_ENQUIRY_MODE === "live";

export function IntakeNotice({ preview }: { preview: string }) {
  return liveIntake ? (
    <>
      Our team uses your details to answer this request. Please leave out
      passport and payment information.
    </>
  ) : (
    <>{preview}</>
  );
}

export function IntakeReceipt({ reference }: { reference?: string }) {
  return (
    <span>
      {reference && <>Reference {reference}. </>}
      {liveIntake ? (
        "Your request is saved for the Americco team. No reservation or payment has been made."
      ) : (
        <>
          In this preview nobody will contact you. Test details are deleted
          after {retentionDays} days.
        </>
      )}
    </span>
  );
}
