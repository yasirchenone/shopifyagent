import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  BlockStack,
  Box,
  Card,
  DataTable,
  Layout,
  Page,
  Text,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";
import prisma from "../db.server";

type LoaderData = {
  contacts: Array<{
    id: string;
    phoneNumber: string;
    storeId: string;
    createdAt: string;
  }>;
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  const contacts = await prisma.customerContact.findMany({
    orderBy: { createdAt: "desc" },
  });

  return json<LoaderData>({
    contacts: contacts.map((contact) => ({
      id: contact.id,
      phoneNumber: contact.phoneNumber,
      storeId: contact.storeId,
      createdAt: contact.createdAt.toISOString(),
    })),
  });
};

export default function ContactsPage() {
  const { contacts } = useLoaderData<typeof loader>();

  const rows = contacts.map((contact) => [
    contact.phoneNumber,
    contact.storeId,
    new Date(contact.createdAt).toLocaleString(),
  ]);

  return (
    <Page>
      <TitleBar title="WhatsApp contacts" />
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="300">
              <Text as="h2" variant="headingMd">
                Collected phone numbers
              </Text>
              {contacts.length === 0 ? (
                <Box paddingBlockStart="300">
                  <Text as="p" variant="bodyMd" tone="subdued">
                    No contacts collected yet. Once shoppers opt in on the storefront
                    widget, their phone numbers will appear here.
                  </Text>
                </Box>
              ) : (
                <DataTable
                  columnContentTypes={["text", "text", "text"]}
                  headings={["Phone", "Store", "Collected"]}
                  rows={rows}
                />
              )}
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
