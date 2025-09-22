
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllOrders, getOrdersByUserId } from "@/services/orderService";
import { OrderActions } from "./_components/order-actions";
import type { Order } from "@/lib/types";
import { getUserProfile } from "@/services/userService";
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminOrdersPage() {
  const searchParams = useSearchParams();
  const customerId = searchParams.get('customerId') || undefined;

  const [orders, setOrders] = useState<Order[]>([]);
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [ordersData, customerData] = await Promise.all([
        customerId ? getOrdersByUserId(customerId) : getAllOrders(),
        customerId ? getUserProfile(customerId) : Promise.resolve(null),
      ]);
      setOrders(ordersData);
      setCustomer(customerData);
      setLoading(false);
    };

    fetchData();
  }, [customerId]);

  const title = customerId && customer ? `Orders for ${customer.name}` : "Manage Orders";
  const description = customerId
    ? `Viewing all orders placed by ${customer?.email}`
    : "View and process customer orders. Filter by status using the tabs below.";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Orders</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
        {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <OrderActions orders={orders} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
