import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nchirjrnmlyfgixgvjnu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5jaGlyanJubWx5ZmdpeGd2am51Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzMDY0NzEsImV4cCI6MjA4Nzg4MjQ3MX0.fULB0IkgFSzvqjLUEJ6fFyy617EV67xKJ8FSAgp3RKw';

const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  console.log("Invoking...");
  const { data, error } = await supabase.functions.invoke('generate_prompt', {
    body: { studentAnswers: "test" }
  });
  console.log("Data:", data);
  console.log("Error:", error);
}

test();
