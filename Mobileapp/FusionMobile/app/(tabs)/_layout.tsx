import React from "react";

import { Tabs } from "expo-router";

import { Theme } from "../../constants/theme";


export default function TabsLayout() {

  return (

    <Tabs>

      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          headerShown: false,
        }}
      />

    </Tabs>

  );

}