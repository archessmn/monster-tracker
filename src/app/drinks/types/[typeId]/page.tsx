"use client";

import { Group, Stack, Table, Title } from "@mantine/core";
import { use } from "react";

import { api } from "@/trpc/react";

export default function DrinkBrandPage({
  params: paramsPromise,
}: {
  params: Promise<{ typeId: string }>;
}) {
  const params = use(paramsPromise);

  const type = api.drinkTypes.read.useQuery({
    type_id: params.typeId,
  });

  return (
    <Stack>
      <Group>
        <Title>{type.data?.name}</Title>
        <Stack ml={"auto"}>
          <Table variant="vertical">
            <Table.Tbody>
              <Table.Tr>
                <Table.Th>Caffine content:</Table.Th>
                <Table.Td>
                  {type.data &&
                    Math.round(
                      type.data.caffeine_100ml * (type.data.total_ml / 100),
                    )}
                  mg
                </Table.Td>
              </Table.Tr>
              <Table.Tr>
                <Table.Th>Caffine / 100ml:</Table.Th>
                <Table.Td>{type.data && type.data.caffeine_100ml}mg</Table.Td>
              </Table.Tr>
              <Table.Tr>
                <Table.Th>Size:</Table.Th>
                <Table.Td>{type.data && type.data.total_ml}ml</Table.Td>
              </Table.Tr>
            </Table.Tbody>
          </Table>
        </Stack>
      </Group>
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Barcodes</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {type.data?.barcodes.map((barcode) => (
            <Table.Tr key={barcode.id}>
              <Table.Td>{barcode.barcode}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
