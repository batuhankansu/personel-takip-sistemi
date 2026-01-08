import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("Seeding database...")

  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 10)
  
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      password: hashedPassword,
      name: "Admin User",
      role: "ADMIN",
    },
  })

  console.log("Created admin user:", adminUser.email)

  // Create sample employee
  const employee = await prisma.employee.create({
    data: {
      employeeId: "EMP001",
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
      phone: "+905551234567",
      department: "Engineering",
      position: "Software Developer",
      hireDate: new Date("2023-01-15"),
      salary: 50000,
      status: "ACTIVE",
      userId: adminUser.id,
    },
  })

  console.log("Created employee:", employee.employeeId)

  // Create employee user
  const employeePassword = await bcrypt.hash("employee123", 10)
  const employeeUser = await prisma.user.create({
    data: {
      email: "employee@example.com",
      password: employeePassword,
      name: "Employee User",
      role: "EMPLOYEE",
    },
  })

  const employee2 = await prisma.employee.create({
    data: {
      employeeId: "EMP002",
      firstName: "Jane",
      lastName: "Smith",
      email: "jane.smith@example.com",
      phone: "+905559876543",
      department: "Marketing",
      position: "Marketing Manager",
      hireDate: new Date("2023-03-20"),
      salary: 45000,
      status: "ACTIVE",
      userId: employeeUser.id,
    },
  })

  console.log("Created employee user:", employeeUser.email)
  console.log("Created employee:", employee2.employeeId)

  console.log("Seeding completed!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
