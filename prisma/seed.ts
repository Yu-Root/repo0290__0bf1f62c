import { PrismaClient, Role, MeterType, MeterStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化数据库...');

  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash('123456', saltRounds);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
      name: '系统管理员',
      role: Role.admin,
      email: 'admin@energy.com',
    },
  });
  console.log('创建管理员账号:', admin.username);

  const energyManager = await prisma.user.upsert({
    where: { username: 'manager' },
    update: {},
    create: {
      username: 'manager',
      password: hashedPassword,
      name: '能源经理',
      role: Role.energy_manager,
      email: 'manager@energy.com',
    },
  });
  console.log('创建能源经理账号:', energyManager.username);

  const viewer = await prisma.user.upsert({
    where: { username: 'viewer' },
    update: {},
    create: {
      username: 'viewer',
      password: hashedPassword,
      name: '查看用户',
      role: Role.viewer,
      email: 'viewer@energy.com',
    },
  });
  console.log('创建查看用户账号:', viewer.username);

  const building1 = await prisma.building.upsert({
    where: { id: 'building-1' },
    update: {},
    create: {
      id: 'building-1',
      name: '生产车间A',
      description: '主要生产车间，包含多条生产线',
    },
  });

  const building2 = await prisma.building.upsert({
    where: { id: 'building-2' },
    update: {},
    create: {
      id: 'building-2',
      name: '办公楼B',
      description: '行政办公楼',
    },
  });

  const building3 = await prisma.building.upsert({
    where: { id: 'building-3' },
    update: {},
    create: {
      id: 'building-3',
      name: '仓库C',
      description: '原材料和成品仓库',
    },
  });
  console.log('创建建筑数据:', building1.name, building2.name, building3.name);

  const electricityMeter = await prisma.meter.upsert({
    where: { serialNumber: 'ELEC-001' },
    update: {},
    create: {
      name: '生产车间A-主电表',
      type: MeterType.electricity,
      serialNumber: 'ELEC-001',
      buildingId: building1.id,
      status: MeterStatus.active,
      description: '生产车间A总电力表',
    },
  });

  const waterMeter = await prisma.meter.upsert({
    where: { serialNumber: 'WATER-001' },
    update: {},
    create: {
      name: '生产车间A-水表',
      type: MeterType.water,
      serialNumber: 'WATER-001',
      buildingId: building1.id,
      status: MeterStatus.active,
      description: '生产车间A总水表',
    },
  });

  const gasMeter = await prisma.meter.upsert({
    where: { serialNumber: 'GAS-001' },
    update: {},
    create: {
      name: '生产车间A-气表',
      type: MeterType.gas,
      serialNumber: 'GAS-001',
      buildingId: building1.id,
      status: MeterStatus.active,
      description: '生产车间A总燃气表',
    },
  });

  const officeElectricityMeter = await prisma.meter.upsert({
    where: { serialNumber: 'ELEC-002' },
    update: {},
    create: {
      name: '办公楼B-电表',
      type: MeterType.electricity,
      serialNumber: 'ELEC-002',
      buildingId: building2.id,
      status: MeterStatus.active,
      description: '办公楼B总电表',
    },
  });

  console.log('创建仪表数据:', electricityMeter.name, waterMeter.name, gasMeter.name, officeElectricityMeter.name);

  const electricityRule = await prisma.alarmRule.upsert({
    where: { id: 'rule-electricity-001' },
    update: {},
    create: {
      id: 'rule-electricity-001',
      meterId: electricityMeter.id,
      name: '电力超阈值告警',
      threshold: 100.0,
      operator: '>',
      enabled: true,
    },
  });

  const waterRule = await prisma.alarmRule.upsert({
    where: { id: 'rule-water-001' },
    update: {},
    create: {
      id: 'rule-water-001',
      meterId: waterMeter.id,
      name: '水流超阈值告警',
      threshold: 50.0,
      operator: '>',
      enabled: true,
    },
  });

  console.log('创建告警规则:', electricityRule.name, waterRule.name);

  const now = new Date();
  const readings = [];

  for (let i = 0; i < 24; i++) {
    const timestamp = new Date(now.getTime() - (24 - i) * 60 * 60 * 1000);
    readings.push(
      {
        meterId: electricityMeter.id,
        value: 60 + Math.random() * 30,
        timestamp,
      },
      {
        meterId: waterMeter.id,
        value: 20 + Math.random() * 20,
        timestamp,
      }
    );
  }

  for (const reading of readings) {
    await prisma.meterReading.upsert({
      where: { id: `${reading.meterId}-${reading.timestamp.getTime()}` },
      update: {},
      create: {
        id: `${reading.meterId}-${reading.timestamp.getTime()}`,
        ...reading,
      },
    });
  }

  console.log('创建历史读数数据:', readings.length, '条');
  console.log('数据库初始化完成!');
  console.log('\n默认账号:');
  console.log('  管理员: admin / 123456');
  console.log('  能源经理: manager / 123456');
  console.log('  查看用户: viewer / 123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
