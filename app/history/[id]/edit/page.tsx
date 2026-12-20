import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { kstDateKey, shortLabel } from "@/lib/time";
import { Keypad } from "@/app/record/keypad";
import { Screen } from "@/components/page-header";

// 잘못 넣은 혈압 숫자 고치기 — 숫자판으로 다시 눌러요. RLS 때문에 본인 기록만 열려요.
export default function EditRecordPage(props: PageProps<"/history/[id]/edit">) {
  return (
    <Screen>
      <Suspense>
        <EditContent {...props} />
      </Suspense>
    </Screen>
  );
}

async function EditContent({ params }: PageProps<"/history/[id]/edit">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: r } = await supabase
    .from("bp_records")
    .select("id, systolic, diastolic, pulse, measured_at")
    .eq("id", id)
    .maybeSingle();
  if (!r) notFound();

  return (
    <Keypad
      edit={{
        id: r.id,
        systolic: r.systolic,
        diastolic: r.diastolic,
        pulse: r.pulse,
        when: shortLabel(kstDateKey(new Date(r.measured_at))),
      }}
    />
  );
}
