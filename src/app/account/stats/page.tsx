"use client";

import { Card, Center, SimpleGrid, Table, Text, Title } from "@mantine/core";
import dayjs from "dayjs";

import { api } from "@/trpc/react";

export default function StatsPage() {
  const [drinkLogs] = api.drinkLogs.list.useSuspenseQuery();
  const [typesDrunk] = api.drinkTypes.getAllDrunk.useSuspenseQuery();

  const [firstType] = api.drinkTypes.getFromBarcode.useSuspenseQuery({
    barcode: drinkLogs.at(-1)!.barcode,
  });

  let totalCaffeine = 0;

  typesDrunk.map(
    (v) =>
      (totalCaffeine +=
        Math.round(v.caffeine_100ml * (v.total_ml / 100)) * v.timesDrunk),
  );

  return (
    <SimpleGrid minColWidth={"400px"}>
      <Card>
        <Title>First Drink</Title>
        <Text>
          {firstType!.name
            .toLowerCase()
            .includes(firstType!.brand.name.toLowerCase())
            ? firstType!.name
            : `${firstType!.brand.name} ${firstType!.name}`}
        </Text>
        <Text>
          {dayjs(drinkLogs.at(-1)!.datetime).format("D MMMM [at] HH:mm")}
        </Text>
      </Card>
      <Card>
        <Title>Total Drinks</Title>
        <Center>
          <Title>{drinkLogs.length}</Title>
        </Center>
      </Card>
      <Card>
        <Title>Types Drunk</Title>
        <Center>
          <Title>{typesDrunk.length}</Title>
        </Center>
      </Card>
      <Card>
        <Title>Total Caffeine</Title>
        <Center>
          <Title>{totalCaffeine}mg</Title>
        </Center>
      </Card>
      <Card>
        <Title>Most Drunk</Title>
        <Table>
          <Table.Tbody>
            {typesDrunk.slice(0, 5).map((v, idx) => (
              <Table.Tr key={v.id}>
                <Table.Td>
                  <Title order={3}>{idx + 1}</Title>
                </Table.Td>
                <Table.Td>
                  {v.name.toLowerCase().includes(v.brand.name.toLowerCase())
                    ? v.name
                    : `${v.brand.name} ${v.name}`}
                </Table.Td>
                <Table.Td>{v.timesDrunk}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>
    </SimpleGrid>
  );
}
