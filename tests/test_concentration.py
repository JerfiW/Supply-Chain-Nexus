import pytest

from models.concentration import hhi


@pytest.mark.parametrize("amounts, expected", [
    ([2, 0], 1), ([3]*4, .25), ([1, 3], .625),
    ([], None), ([0], None), ([1, None], None),
])
def test_concentration(amounts, expected):
    assert hhi(amounts) == expected


@pytest.mark.parametrize("bad", [-1, float("nan"), float("inf")])
def test_invalid(bad):
    with pytest.raises(ValueError):
        hhi([bad])
