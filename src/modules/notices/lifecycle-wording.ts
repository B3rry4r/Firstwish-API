/**
 * G5: the wording of the lifecycle messages when the database holds no row for them yet (a database before its seed): a person must still
 * get the email. The same words are in prisma/seed-data/MessageTemplate.json.
 */
export const LIFECYCLE_WORDING: Readonly<Record<string, { subject: string; body: string }>> = {
  erased: {
    subject: "Your Firstwish account is erased",
    body: "Hi,\n\nYour Firstwish account is erased. Your wishes, your dates and your sign in are removed, and this cannot be undone.\n\nIf you paid for a Pass, erasing does not refund it. To ask about a refund, write to us at the contact page on our site and we will answer.\n\nIf you did not do this, write to us at once.\n\nFirstwish",
  },
  "date-reminder": {
    subject: "{for}'s {what} is in {days}",
    body: "Hi {name},\n\n{for}'s {what} is in {days}. {lead}\n{link}\n\nFirstwish",
  },
  anniversary: {
    subject: "The wish for {for} has an anniversary",
    body: "Hi {name},\n\nThe wish for {for} first opened {years} ago today. It is resting now, and you can wake it with this link:\n{link}\n\nFirstwish",
  },
  "pass-ends-soon": {
    subject: "Your Pass ends on {date}",
    body: "Hi {name},\n\nYour Pass ends on {date}. Your wishes stay yours. To keep the Pass, buy another one in the app before then.\n\nFirstwish",
  },
  "pass-ended": {
    subject: "Your Pass has ended",
    body: "Hi {name},\n\nYour Pass ended on {date}. Everything you made stays yours. You can buy another Pass in the app whenever you like.\n\nFirstwish",
  },
  "plan-renewal": {
    subject: "Your plan runs out on {date}",
    body: "Hi {name},\n\nYour plan for {business} runs out on {date}. Pay for the next month in the app to keep it going.\n\nFirstwish",
  },
  "plan-ended": {
    subject: "Your plan has ended",
    body: "Hi {name},\n\nYour plan for {business} ended on {date}. Your wishes stay yours. Pay in the app to start a new month.\n\nFirstwish",
  },
  "resting-receiver": {
    subject: "The wish {from} made for you rests on {date}",
    body: "Hi {name},\n\n{from} made you a wish, and it rests on {date}. You can keep it, and it wakes. {from} can also make it into a video file for you to keep.\n{link}\n\nFirstwish",
  },
  "team-date": {
    subject: "Add your words to the wish for {for}",
    body: "Hi {name},\n\n{for}'s day is on {date}. {business} is making them a wish. Add a few words of your own, and they will play in it:\n{link}\n\nFirstwish",
  },
  "team-approve": {
    subject: "Approve the wish for {for}",
    body: "Hi {name},\n\n{for}'s day is tomorrow ({date}). Approve it and their wish is made, with any words the team added:\n{link}\n\nFirstwish",
  },
};
