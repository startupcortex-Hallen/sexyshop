-- Ajuste da regra de parcelamento para refletir a vitrine real:
-- parcelas sem juros somente quando cada parcela fica a partir de R$ 50,00
-- (ex.: R$ 109,90 em 2x; R$ 289,90 em 3x).
update public.store_settings set min_installment_value = 50 where id = 1;
