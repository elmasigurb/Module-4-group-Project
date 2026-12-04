# Kvitt

**Important receipts. One place to find them.**

Kvitt keeps receipts for important purchases in one place, together with their return deadlines and warranties. Module 4 group project (Connecting to the World) by Elma, Sultan and Valdís.

**[Open the app](https://module-4-group-project.vercel.app)** · **[Read the AI report](https://module-4-group-project.vercel.app/report/)**

## The problem

Receipts end up in drawers, inboxes and photo rolls. When something breaks, people have to search several places to find the receipt and the warranty date. In our interviews with four people, records were stored in many different places, and one of the four could not find the receipt we asked about.

## What Kvitt does

- **Upload** a photo or PDF of a receipt
- **Review and save** product, store, date, amount, category, return deadline and warranty
- **Find** receipts again, sorted by date and grouped in categories
- **See deadlines** for returns and warranties in one place
- **Edit or delete** a receipt, and sign out
- Works on a **phone** first, and scales up to a **desktop** layout with a sidebar

The app is in Icelandic. Details are entered by hand; reading receipts automatically (OCR) is a possible next step.

## How it is built

- **React + TypeScript** with Vite and React Router, designed in **Figma** (lo-fi, style guide and hi-fi)
- **Supabase** for accounts and data, with Row Level Security so each user only sees their own receipts
- **Cloudinary** for receipt images, resized on the fly for thumbnails and full views
- **kvitt-mcp**, our own read-only MCP server that lets an AI assistant read receipts and reminders
- **Storybook** component library with design tokens shared with Figma, hosted on **Vercel**

## Team

| Who    | Main contributions                                                                 |
| ------ | ---------------------------------------------------------------------------------- |
| Elma   | Design sprint and design (with Valdís), most of the app code with help from Claude |
| Sultan | Foundation of the style guide, the Supabase project and connecting the app to it   |
| Valdís | Design sprint and design (with Elma), the kvitt-mcp server and connecting it       |

## AI report

How we built Kvitt and how we used AI: the decision log, what the AI got wrong, interactive code explanations and more.

**→ [module-4-group-project.vercel.app/report/](https://module-4-group-project.vercel.app/report/)** (source: [`report/index.html`](report/index.html))

---

Running the project locally: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)
