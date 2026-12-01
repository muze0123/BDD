export const statuses = ['original', 'reused', 'repurposed', 'remanufactured', 'waste'] as const;
export type BatteryStatus = (typeof statuses)[number];

export interface DistributionBin {
  lowerBound: number;
  upperBound: number;
  binValue: number;
}

export type BatteryRecord = {
  serialNumber: string;
  dynamicDataAccessCode: string;
  id: string;
  collectTime: string;
  batteryStatus: BatteryStatus;
  remainingUsableEnergy?: number;
  stateOfCertifiedEnergy: number;
  numberOfChargingCycles?: number;
  numberOfDischargingCycles?: number;
  overChargeEvents?: number;
  overDischargeEvents?: number;
  negativeEvents?: string;
  stateOfChargeHistogram?: DistributionBin[];
  temperatureHistogram?: DistributionBin[];
};

// Representative successful collections, with separate records for different collection times.
// The retrieval service owns persistence and merges omitted optional values from the previous collection.
export const records: readonly BatteryRecord[] = [
  {
    id: 'battery-01',
    serialNumber: 'CELL-2026-000236',
    dynamicDataAccessCode: 'EV-2026-••••-0236',
    collectTime: '2026-11-10 10:30:00',
    batteryStatus: 'original',
    remainingUsableEnergy: 51.25,
    stateOfCertifiedEnergy: 90,
    numberOfChargingCycles: 430,
    numberOfDischargingCycles: 428,
    overChargeEvents: 1,
    overDischargeEvents: 2,
    negativeEvents: '2026-10-01 碰撞后已检修',
    stateOfChargeHistogram: [
      { lowerBound: 0, upperBound: 20, binValue: 35.5 },
      { lowerBound: 20, upperBound: 80, binValue: 1810 },
      { lowerBound: 80, upperBound: 100, binValue: 420.25 },
    ],
    temperatureHistogram: [
      { lowerBound: -20, upperBound: 0, binValue: 12 },
      { lowerBound: 0, upperBound: 35, binValue: 2200.5 },
      { lowerBound: 35, upperBound: 60, binValue: 53.25 },
    ],
  },
  ...Array.from({ length: 14 }, (_, index): BatteryRecord => {
    const sequence = String(237 + index);
    const day = String(9 - Math.floor(index / 2)).padStart(2, '0');
    return {
      id: `battery-${index + 2}`,
      serialNumber: `CELL-2026-${sequence.padStart(6, '0')}`,
      dynamicDataAccessCode: `EV-2026-••••-${sequence.padStart(4, '0')}`,
      collectTime: `2026-11-${day} ${index % 2 ? '09' : '16'}:20:00`,
      batteryStatus: statuses[index % statuses.length],
      stateOfCertifiedEnergy: 87 - index * 2,
      ...(index % 3 !== 1 && {
        remainingUsableEnergy: 48 - index * 2.5,
        numberOfChargingCycles: 390 + index * 19,
        numberOfDischargingCycles: 388 + index * 19,
        overChargeEvents: index % 3,
        overDischargeEvents: index % 2,
      }),
    };
  }),
  {
    id: 'battery-01-previous',
    serialNumber: 'CELL-2026-000236',
    dynamicDataAccessCode: 'EV-2026-••••-0236',
    collectTime: '2026-11-08 10:30:00',
    batteryStatus: 'original',
    remainingUsableEnergy: 51.5,
    stateOfCertifiedEnergy: 91,
    numberOfChargingCycles: 427,
    numberOfDischargingCycles: 425,
    stateOfChargeHistogram: [
      { lowerBound: 0, upperBound: 20, binValue: 34 },
      { lowerBound: 20, upperBound: 80, binValue: 1806 },
      { lowerBound: 80, upperBound: 100, binValue: 419 },
    ],
  },
];
