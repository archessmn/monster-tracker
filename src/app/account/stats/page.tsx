import {
  Card,
  Center,
  SimpleGrid,
  Table,
  TableTbody,
  TableTd,
  TableTr,
  Text,
  Title,
} from "@mantine/core";
import dayjs from "dayjs";

import { api } from "@/trpc/server";

export default async function StatsPage() {
  const drinkLogs = await api.drinkLogs.list();
  const typesDrunk = await api.drinkTypes.getAllDrunk();

  const firstType = await api.drinkTypes.getFromBarcode({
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
          <TableTbody>
            {typesDrunk.slice(0, 5).map((v, idx) => (
              <TableTr key={v.id}>
                <TableTd>
                  <Title order={3}>{idx + 1}</Title>
                </TableTd>
                <TableTd>
                  {v.name.toLowerCase().includes(v.brand.name.toLowerCase())
                    ? v.name
                    : `${v.brand.name} ${v.name}`}
                </TableTd>
                <TableTd>{v.timesDrunk}</TableTd>
              </TableTr>
            ))}
          </TableTbody>
        </Table>
      </Card>
    </SimpleGrid>
  );
}
