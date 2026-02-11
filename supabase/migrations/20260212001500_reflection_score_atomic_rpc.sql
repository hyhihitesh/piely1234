create or replace function public.apply_reflection_adjustment(
  p_startup_id uuid,
  p_task_id uuid,
  p_reflection_text text,
  p_validation_impact text,
  p_score_adjustment_recommendation int,
  p_reasoning text
)
returns table(total_score int, breakdown jsonb)
language plpgsql
as $$
declare
  current_breakdown jsonb;
  current_validation_progress int;
  next_validation_progress int;
  next_breakdown jsonb;
  next_total int;
begin
  if p_validation_impact not in ('Positive', 'Neutral', 'Negative') then
    raise exception 'Invalid validation impact';
  end if;

  if p_score_adjustment_recommendation < -2 or p_score_adjustment_recommendation > 2 then
    raise exception 'Invalid score adjustment recommendation';
  end if;

  insert into public.reflections (
    task_id,
    startup_id,
    reflection_text,
    validation_impact,
    score_adjustment_recommendation,
    reasoning
  )
  values (
    p_task_id,
    p_startup_id,
    p_reflection_text,
    p_validation_impact,
    p_score_adjustment_recommendation,
    p_reasoning
  );

  select s.breakdown
  into current_breakdown
  from public.scores s
  where s.startup_id = p_startup_id
  for update;

  if current_breakdown is null then
    raise exception 'Score row not found for startup %', p_startup_id;
  end if;

  current_breakdown := jsonb_strip_nulls(
    jsonb_build_object(
      'problem_clarity', coalesce((current_breakdown->>'problem_clarity')::int, 0),
      'icp_precision', coalesce((current_breakdown->>'icp_precision')::int, 0),
      'differentiation_strength', coalesce((current_breakdown->>'differentiation_strength')::int, 0),
      'monetization_logic', coalesce((current_breakdown->>'monetization_logic')::int, 0),
      'validation_progress', coalesce((current_breakdown->>'validation_progress')::int, 0)
    )
  );

  current_validation_progress := coalesce((current_breakdown->>'validation_progress')::int, 0);
  next_validation_progress := greatest(0, least(20, current_validation_progress + p_score_adjustment_recommendation));
  next_breakdown := jsonb_set(
    current_breakdown,
    '{validation_progress}',
    to_jsonb(next_validation_progress),
    true
  );
  next_total :=
    coalesce((next_breakdown->>'problem_clarity')::int, 0) +
    coalesce((next_breakdown->>'icp_precision')::int, 0) +
    coalesce((next_breakdown->>'differentiation_strength')::int, 0) +
    coalesce((next_breakdown->>'monetization_logic')::int, 0) +
    coalesce((next_breakdown->>'validation_progress')::int, 0);

  update public.scores
  set total_score = next_total,
      breakdown = next_breakdown
  where startup_id = p_startup_id;

  insert into public.score_history (startup_id, source, total_score, breakdown)
  values (p_startup_id, 'reflection_adjustment', next_total, next_breakdown);

  return query
  select next_total, next_breakdown;
end;
$$;
