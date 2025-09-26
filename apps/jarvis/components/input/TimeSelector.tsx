import { DateTime } from "luxon";
import React, { useEffect, useMemo, useState } from "react";
import Input from "./Input";
import { useColors } from "@/hooks/useColorScheme";

interface TimeSelectorProps {
  timestamp: string | null;
  update: (timestamp: string | null) => void;
}

export default function TimeSelector(props: TimeSelectorProps) {
  const colors = useColors();

  const isValid = useMemo<boolean>(() => {
    if (!props.timestamp) return false;
    const time = DateTime.fromSQL(props.timestamp);
    if (time.isValid) {
      return true;
    } else {
      return false;
    }
  }, [props.timestamp]);

  return (
    <Input
      value={props.timestamp || undefined}
      updateValue={(text) => props.update(text || null)}
      style={
        !isValid &&
        props.timestamp && {
          borderWidth: 2,
          borderColor: colors.error200,
        }
      }
    />
  );
}
